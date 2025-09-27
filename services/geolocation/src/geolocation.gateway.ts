import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { InjectModel } from '@nestjs/mongoose'; // Import InjectModel
import { Model } from 'mongoose'; // Import Model
import {
  LocationUpdate,
  LocationUpdateDocument,
} from './schemas/location-update.schema'; // Import schema and document type
import { Logger } from '@nestjs/common'; // Import Logger

interface LocationUpdatePayload {
  userId: string; // Identificador del usuario o dispositivo (repartidor)
  orderId?: string; // Identificador del pedido, ahora opcional para actualizaciones generales de ubicación del repartidor
  lat: number;
  lng: number;
  timestamp: number; // Consider changing to Date in payload as well for consistency, or convert in handler
}

interface JoinOrderRoomDto {
  orderId: string;
}

interface GetDealerLocationDto {
  userId: string;
}

interface GetHistoricalRouteDto {
  userId: string;
  orderId: string;
}

@WebSocketGateway({
  cors: {
    origin: '*', // En producción, especifica los orígenes permitidos
  },
  namespace: 'geolocation', // Namespace para las conexiones de geolocalización
})
export class GeolocationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(GeolocationGateway.name); // Initialize Logger
  private onlineDealers: Map<
    string,
    {
      userId: string;
      lat: number;
      lng: number;
      lastUpdate: number;
      clientId: string;
    }
  > = new Map();

  constructor(
    @InjectModel(LocationUpdate.name)
    private locationUpdateModel: Model<LocationUpdateDocument>,
  ) {}

  handleConnection(client: Socket, ...args: any[]) {
    this.logger.log(`Client connected: ${client.id} to geolocation namespace`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(
      `Client disconnected: ${client.id} from geolocation namespace`,
    );
    let disconnectedUserId: string | null = null;
    for (const [userId, dealerData] of this.onlineDealers.entries()) {
      if (dealerData.clientId === client.id) {
        disconnectedUserId = userId;
        break;
      }
    }

    if (disconnectedUserId) {
      this.onlineDealers.delete(disconnectedUserId);
      this.logger.log(
        `Dealer ${disconnectedUserId} (client ${client.id}) removed from online list due to disconnection.`,
      );
    } else {
      this.logger.log(
        `Client ${client.id} disconnected, but no associated dealer found in online list. May have been inactive or not a dealer client.`,
      );
    }
  }

  @SubscribeMessage('joinOrderRoom')
  handleJoinOrderRoom(
    @MessageBody() data: JoinOrderRoomDto,
    @ConnectedSocket() client: Socket,
  ): void {
    const roomName = `order_${data.orderId}`;
    client.join(roomName);
    console.log(`Client ${client.id} joined room: ${roomName}`);
    client.emit('joinedOrderRoom', {
      orderId: data.orderId,
      room: roomName,
      status: 'success',
    });
  }

  @SubscribeMessage('leaveOrderRoom') // Opcional: permitir que los clientes dejen las salas explícitamente
  handleLeaveOrderRoom(
    @MessageBody() data: JoinOrderRoomDto,
    @ConnectedSocket() client: Socket,
  ): void {
    const roomName = `order_${data.orderId}`;
    client.leave(roomName);
    console.log(`Client ${client.id} left room: ${roomName}`);
    client.emit('leftOrderRoom', {
      orderId: data.orderId,
      room: roomName,
      status: 'success',
    });
  }

  @SubscribeMessage('updateLocation')
  async handleLocationUpdate(
    @MessageBody() payload: LocationUpdatePayload,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    // Return Promise<void> as it\'s an async operation
    this.logger.log(
      `Received location update from ${payload.userId || client.id}: ${JSON.stringify(payload)}`,
    );

    // Actualizar la ubicación del repartidor en onlineDealers
    // Usamos payload.userId como identificador del repartidor
    if (payload.userId) {
      this.onlineDealers.set(payload.userId, {
        userId: payload.userId,
        lat: payload.lat,
        lng: payload.lng,
        lastUpdate: payload.timestamp,
        clientId: client.id, // Guardar el clientId del socket actual
      });
      this.logger.log(
        `Dealer ${payload.userId} location updated (client ${client.id}): ${payload.lat}, ${payload.lng}`,
      );
    }

    // Si la actualización de ubicación está asociada a un pedido específico
    if (payload.orderId) {
      const roomName = `order_${payload.orderId}`;
      this.logger.log(
        `Location update is for order ${payload.orderId}. Relaying to room ${roomName}.`,
      );
      // Guardar en MongoDB
      try {
        const newLocationUpdate = new this.locationUpdateModel({
          ...payload,
          timestamp: new Date(payload.timestamp), // Convert number to Date if necessary
        });
        await newLocationUpdate.save();
        this.logger.log(
          `Location update for order ${payload.orderId} saved to DB.`,
        );
      } catch (error) {
        this.logger.error(
          `Failed to save location update for order ${payload.orderId}:`,
          error.stack,
        );
        client.emit('locationUpdateFailed', {
          orderId: payload.orderId,
          error: 'Failed to save location data',
        });
      }
      // Retransmitir la actualización de ubicación solo a los clientes en la sala del pedido.
      client.to(roomName).emit('locationUpdated', payload);
    } else {
      // Si es una actualización general de ubicación del repartidor, no asociada a un pedido específico,
      // podríamos emitirla a un canal general de administradores o no hacer nada más aquí.
      // Por ahora, solo actualizamos su posición en `onlineDealers`.
      client.emit('locationUpdateAcknowledged', {
        userId: payload.userId,
        status: 'success',
      });
    }
  }

  @SubscribeMessage('getOnlineDealers')
  handleGetOnlineDealers(@ConnectedSocket() client: Socket): void {
    // Opcionalmente, limpiar repartidores que no han actualizado en mucho tiempo
    const now = Date.now();
    this.onlineDealers.forEach((dealer, userId) => {
      // No eliminamos si el socket actual es el del repartidor y está activo pidiendo la lista
      // (aunque este chequeo es más relevante si el repartidor mismo pidiera esta lista)
      if (dealer.clientId !== client.id && now - dealer.lastUpdate > 300000) {
        // 5 minutos de inactividad
        this.onlineDealers.delete(userId);
        this.logger.log(
          `Dealer ${userId} (client ${dealer.clientId}) removed due to inactivity.`,
        );
      }
    });
    const dealersList = Array.from(this.onlineDealers.values()).map((d) => ({
      userId: d.userId,
      lat: d.lat,
      lng: d.lng,
      lastUpdate: d.lastUpdate,
      // No exponemos clientId al servicio de pedidos
    }));
    this.logger.log(
      `Sending online dealers list to ${client.id}: ${dealersList.length} dealers`,
    );
    client.emit('onlineDealersList', dealersList);
  }

  // Method to allow other services (like AppService) to get the current list
  public getCurrentlyOnlineDealers(): Array<{
    userId: string;
    lat: number;
    lng: number;
    lastUpdate: number;
  }> {
    // Opcionalmente, limpiar repartidores que no han actualizado en mucho tiempo
    const now = Date.now();
    this.onlineDealers.forEach((dealer, userId) => {
      // Consider a more robust check if the client is still connected
      // For now, relying on lastUpdate and disconnect handler
      if (now - dealer.lastUpdate > 300000) {
        // 5 minutos de inactividad
        this.onlineDealers.delete(userId);
        this.logger.log(
          `Dealer ${userId} (client ${dealer.clientId}) removed from online list due to inactivity during REST request.`,
        );
      }
    });
    return Array.from(this.onlineDealers.values()).map((d) => ({
      userId: d.userId,
      lat: d.lat,
      lng: d.lng,
      lastUpdate: d.lastUpdate,
    }));
  }

  @SubscribeMessage('getDealerCurrentLocation')
  handleGetDealerCurrentLocation(
    @MessageBody() data: GetDealerLocationDto,
    @ConnectedSocket() client: Socket,
  ): void {
    this.logger.log(
      `Request for current location of dealer ${data.userId} from client ${client.id}`,
    );
    const dealerInfo = this.onlineDealers.get(data.userId);
    if (dealerInfo) {
      client.emit('dealerCurrentLocation', {
        userId: dealerInfo.userId,
        lat: dealerInfo.lat,
        lng: dealerInfo.lng,
        lastUpdate: dealerInfo.lastUpdate,
      });
    } else {
      client.emit('dealerLocationNotFound', {
        userId: data.userId,
        message: 'Dealer not found or offline.',
      });
    }
  }

  @SubscribeMessage('getDealerHistoricalRoute')
  async handleGetDealerHistoricalRoute(
    @MessageBody() data: GetHistoricalRouteDto,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    this.logger.log(
      `Request for historical route of dealer ${data.userId} for order ${data.orderId} from client ${client.id}`,
    );
    try {
      const routeData = await this.locationUpdateModel
        .find({
          userId: data.userId,
          orderId: data.orderId,
        })
        .sort({ timestamp: 'asc' })
        .exec();

      if (routeData && routeData.length > 0) {
        client.emit('dealerHistoricalRoute', {
          userId: data.userId,
          orderId: data.orderId,
          route: routeData.map((loc) => ({
            lat: loc.lat,
            lng: loc.lng,
            timestamp: loc.timestamp,
          })),
        });
      } else {
        client.emit('historicalRouteNotFound', {
          userId: data.userId,
          orderId: data.orderId,
          message: 'No historical route data found for this dealer and order.',
        });
      }
    } catch (error) {
      this.logger.error(
        `Error fetching historical route for dealer ${data.userId}, order ${data.orderId}:`,
        error.stack,
      );
      client.emit('historicalRouteError', {
        userId: data.userId,
        orderId: data.orderId,
        message: 'An error occurred while fetching historical route data.',
      });
    }
  }
}
