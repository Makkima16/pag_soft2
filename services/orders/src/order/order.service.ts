import {
  Injectable,
  BadRequestException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateOrderDto, OrderDetailInputDto } from './dto/create-order.dto'; // Updated import
import { UpdateOrderDto } from './dto/update-order.dto';
import { v4 as uuidv4 } from 'uuid';
import { DealerAssignmentService } from '../dealer-assignment/dealer-assignment.service';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

const INVENTORY_SERVICE_URL =
  process.env.INVENTORY_SERVICE_URL || 'http://localhost:3002/api/v1';
const AUTH_SERVICE_URL =
  process.env.AUTH_SERVICE_URL || 'http://localhost:3000';
const NOTIFICATIONS_SERVICE_URL =
  process.env.NOTIFICATIONS_SERVICE_URL || 'http://localhost:3001';
const GEOLOCATION_SERVICE_URL = // Added for geolocation service
  process.env.GEOLOCATION_SERVICE_URL || 'http://localhost:3008';

interface StructuredAddress {
  // Added interface for structured address
  lat: number;
  lng: number;
  city: string;
  department: string;
  // Add any other relevant fields the geolocation service might return
}

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);
  constructor(
    private prisma: PrismaService,
    private readonly dealerAssignmentService: DealerAssignmentService,
    private readonly httpService: HttpService,
  ) {}

  private async generateOrderCode(): Promise<string> {
    const lastOrder = await this.prisma.order.findFirst({
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        code: true,
      },
    });

    let nextNumericPart = 1;
    if (lastOrder && lastOrder.code && lastOrder.code.startsWith('ORD-')) {
      const lastNumericPart = parseInt(lastOrder.code.substring(4), 10);
      if (!isNaN(lastNumericPart)) {
        nextNumericPart = lastNumericPart + 1;
      }
    }
    return `ORD-${String(nextNumericPart).padStart(3, '0')}`;
  }

  async create(data: CreateOrderDto) {
    // Validar productos antes de crear la orden
    if (data.orderDetails && data.orderDetails.length > 0) {
      for (const detail of data.orderDetails) {
        const exists = await this.validateProduct(detail.productId);
        if (!exists) {
          throw new BadRequestException(
            `El producto ${detail.productId} no existe en Inventory`,
          );
        }
      }
    }
    // Generar código de pedido si no se proporciona
    const orderCode = data.code || (await this.generateOrderCode());

    // Crear la orden
    const { orderDetails, ...orderData } = data; // 'date' ya no vendrá en 'data'
    const order = await this.prisma.order.create({
      data: {
        ...orderData,
        date: new Date(), // Asignar la fecha actual automáticamente
        code: orderCode,
        // Store orderLocation directly as a string if provided, otherwise undefined/null
        // Assumes the 'orderLocation' field in your Prisma model is of type String
        orderLocation: data.orderLocation,
        orderDetails: orderDetails
          ? {
              create: orderDetails.map(
                ({ productId, amount, unitaryPrice }: OrderDetailInputDto) => ({
                  // Added type
                  productId,
                  amount,
                  unitaryPrice,
                }),
              ),
            }
          : undefined,
      },
      include: { orderDetails: true, dealerAssignments: true },
    });

    // Asignar automáticamente un repartidor usando DealerAssignmentService
    try {
      let structuredOrderLocation: StructuredAddress | undefined = undefined;
      if (data.orderLocation) {
        try {
          const targetUrl = `${GEOLOCATION_SERVICE_URL}/geolocation/geocode`;
          const params = { address: data.orderLocation };
          this.logger.log(
            `OrderService: Attempting to call geolocation service. URL: ${targetUrl}, Params: ${JSON.stringify(params)}`,
          );
          // Call geolocation service using GET to the existing geocode endpoint
          const geoLocationResponse = await firstValueFrom(
            this.httpService.get<StructuredAddress>(
              targetUrl,
              { params: params }, // Send address as a query parameter
            ),
          );
          if (geoLocationResponse.data) {
            structuredOrderLocation = geoLocationResponse.data;
            this.logger.log(
              `Successfully parsed address for order ${order.id}: ${JSON.stringify(structuredOrderLocation)}`,
            );
          } else {
            this.logger.warn(
              `Geolocation service did not return data for address: ${data.orderLocation}`,
            );
          }
        } catch (geoError) {
          this.logger.error(
            `Failed to parse address using geolocation service for order ${order.id}: ${geoError.message}`,
          );
          // Decide if you want to proceed without structured location or throw an error
          // For now, it will proceed and dealerAssignmentService might not be able to auto-assign
        }
      }

      await this.dealerAssignmentService.create(
        {
          orderId: order.id,
          date: new Date(),
          status: 'PENDING',
        },
        structuredOrderLocation, // Pass the structured location
      );
      this.logger.log(
        `Dealer assignment process initiated for order ${order.id} via DealerAssignmentService.`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to assign dealer to order ${order.id} via DealerAssignmentService: ${error.message}`,
      );
    }

    // Enviar notificación por correo electrónico usando HttpService
    if (order.customerEmail && order.code) {
      try {
        const trackingUrl = `http://localhost:3001/track-order?code=${order.code}`; // Assuming this is the client-facing URL for tracking
        const notificationPayload = {
          email: order.customerEmail,
          orderCode: order.code, // Changed from 'code' to 'orderCode'
          trackingUrl: trackingUrl, // Added trackingUrl separately
        };
        await firstValueFrom(
          this.httpService.post(
            `${NOTIFICATIONS_SERVICE_URL}/user/sendOrderConfirmation`,
            notificationPayload,
          ),
        );
        this.logger.log(
          `Notification request sent for order ${order.id} to ${order.customerEmail} via /user/sendOrderConfirmation`,
        );
      } catch (error) {
        this.logger.error(
          `Failed to send notification for order ${order.id} via /user/sendOrderConfirmation: ${error.message}`,
        );
      }
    }

    return this.prisma.order.findUnique({
      where: { id: order.id },
      include: { orderDetails: true, dealerAssignments: true },
    });
  }

  async findAll() {
    return this.prisma.order.findMany({
      include: { orderDetails: true, dealerAssignments: true },
    });
  }

  async findOne(id: string) {
    return this.prisma.order.findUnique({
      where: { id },
      include: { orderDetails: true, dealerAssignments: true },
    });
  }

  async findByCode(code: string) {
    const order = await this.prisma.order.findUnique({
      where: { code },
      include: { orderDetails: true, dealerAssignments: true },
    });
    if (!order) {
      throw new NotFoundException(`Orden con código ${code} no encontrada.`);
    }
    return order;
  }

  async update(id: string, data: UpdateOrderDto) {
    const { orderDetails, ...orderData } = data;

    const prismaUpdateData: any = { ...orderData };

    // Handle orderDetails update only if 'orderDetails' property is explicitly part of the input data
    if (data.hasOwnProperty('orderDetails')) {
      if (orderDetails && orderDetails.length > 0) {
        prismaUpdateData.orderDetails = {
          deleteMany: {}, // Remove all existing details
          create: orderDetails.map((detail: OrderDetailInputDto) => ({
            // Added type
            // Assuming detail structure matches CreateOrderDetailDto: { productId, amount, unitaryPrice }
            // This relies on the client sending correctly structured objects in the any[]
            productId: detail.productId,
            amount: detail.amount,
            unitaryPrice: detail.unitaryPrice,
          })),
        };
      } else {
        // orderDetails is an empty array, null, or undefined (but key was present)
        prismaUpdateData.orderDetails = {
          deleteMany: {}, // Remove all existing details
        };
      }
    }
    // If 'orderDetails' key is not in data, existing orderDetails are not touched.

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: prismaUpdateData,
      include: { orderDetails: true, dealerAssignments: true },
    });
    if (!updatedOrder) {
      throw new NotFoundException(`Order with ID ${id} not found for update.`);
    }
    return updatedOrder;
  }

  async remove(id: string) {
    const orderToRemove = await this.prisma.order.findUnique({
      where: { id },
      include: { orderDetails: true, dealerAssignments: true }, // Include relations
    });

    if (!orderToRemove) {
      throw new NotFoundException(
        `Order with ID ${id} not found for deletion.`,
      );
    }

    await this.prisma.order.delete({ where: { id } });
    return orderToRemove; // Return the fetched order with relations
  }

  private async validateProduct(productId: string): Promise<boolean> {
    try {
      // Usar HttpService en lugar de axios
      const response = await firstValueFrom(
        this.httpService.get(`${INVENTORY_SERVICE_URL}/product/${productId}`),
      );
      return response.status === 200;
    } catch (error) {
      this.logger.error(
        `Error validating product ${productId}: ${error.message}`,
      );
      return false;
    }
  }
}
