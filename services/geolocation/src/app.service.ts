import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import {
  HttpException, // Added HttpException
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  Client,
  DirectionsRequest,
  TravelMode,
  GeocodingAddressComponentType, // Ensure this is imported
} from '@googlemaps/google-maps-services-js';
import { CalculateRouteDto } from './dto/calculate-route.dto';
import { RouteResponseDto } from './interfaces/route-response.interface';
import { OrchestratedRouteRequestDto } from './dto/orchestrated-route.dto'; // Added
import { firstValueFrom } from 'rxjs'; // Added
import { GeolocationGateway } from './geolocation.gateway'; // Import GeolocationGateway

@Injectable()
export class AppService {
  private googleMapsClient: Client;
  private readonly logger = new Logger(AppService.name); // Added
  constructor(
    private configService: ConfigService,
    private readonly httpService: HttpService, // Added HttpService
    private readonly geolocationGateway: GeolocationGateway, // Inject GeolocationGateway
  ) {
    this.googleMapsClient = new Client({});
  }

  async calculateRoute(
    calculateRouteDto: CalculateRouteDto,
  ): Promise<RouteResponseDto> {
    // Return DTO
    const { origin, destination } = calculateRouteDto;
    const apiKey = this.configService.get<string>('GOOGLE_MAPS_API_KEY');

    if (!apiKey) {
      throw new InternalServerErrorException(
        'Google Maps API Key not configured',
      );
    }

    const request: DirectionsRequest = {
      params: {
        origin,
        destination,
        mode: TravelMode.driving,
        key: apiKey, // Now apiKey is guaranteed to be a string
      },
    };

    try {
      const response = await this.googleMapsClient.directions(request);
      this.logger.log(
        'Respuesta completa de Google Maps:',
        JSON.stringify(response.data),
      );
      // Nueva defensa: revisa el status de la respuesta
      if (response.data.status !== 'OK') {
        this.logger.error(
          `Google Maps Directions API error: ${response.data.status} - ${response.data.error_message || ''}`,
        );
        throw new NotFoundException(
          `No se pudo calcular la ruta: ${response.data.status} ${response.data.error_message || ''}`,
        );
      }
      const route = response.data.routes[0];
      if (!route) {
        this.logger.error(
          'No se encontró una ruta entre los puntos dados. Respuesta:',
          JSON.stringify(response.data),
        );
        throw new NotFoundException(
          'No se encontró una ruta entre los puntos dados.',
        );
      }
      if (
        !route.legs ||
        !Array.isArray(route.legs) ||
        route.legs.length === 0
      ) {
        this.logger.error(
          'La ruta encontrada no contiene tramos (legs). Route object:',
          JSON.stringify(route),
        );
        throw new NotFoundException(
          'La ruta encontrada no contiene tramos (legs).',
        );
      }
      if (!route.overview_polyline || !route.overview_polyline.points) {
        this.logger.error(
          'La ruta encontrada no contiene overview_polyline. Route object:',
          JSON.stringify(route),
        );
        throw new NotFoundException(
          'La ruta encontrada no contiene overview_polyline.',
        );
      }
      // Optionally, log the full route object for debugging
      // this.logger.debug('Full route object:', JSON.stringify(route));
      const leg = route.legs[0];
      return {
        distance: leg.distance,
        duration: leg.duration,
        polyline: route.overview_polyline.points,
      };
    } catch (error) {
      this.logger.error('Stack trace:', error?.stack);
      if (error instanceof Error) {
        this.logger.error('Error calculating route:', error.message);
      } else {
        this.logger.error(
          'An unknown error occurred while calculating route:',
          error,
        );
      }
      // It's better to throw a specific error or re-throw the original if it's already an HttpException
      if (error instanceof InternalServerErrorException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to calculate route due to an external service error.',
      );
    }
  }

  async calculateDistanceMatrix(origins: string[], destinations: string[]) {
    const apiKey = this.configService.get<string>('GOOGLE_MAPS_API_KEY');
    if (!apiKey)
      throw new InternalServerErrorException('API Key no configurada');

    try {
      const response = await this.googleMapsClient.distancematrix({
        params: {
          origins,
          destinations,
          mode: TravelMode.driving,
          key: apiKey,
        },
      });

      return response.data;
    } catch (error) {
      if (error instanceof Error) {
        console.error('Error en Distance Matrix:', error.message);
      } else {
        console.error('An unknown error occurred in Distance Matrix:', error);
      }
      throw new InternalServerErrorException(
        'Error calculando matriz de distancias',
      );
    }
  }

  async geocodeAddress(address: string) {
    const apiKey = this.configService.get<string>('GOOGLE_MAPS_API_KEY');
    if (!apiKey) {
      this.logger.error('Google Maps API Key not configured');
      throw new InternalServerErrorException(
        'Google Maps API Key not configured',
      );
    }

    try {
      this.logger.log(`Attempting to geocode address: ${address}`);
      const response = await this.googleMapsClient.geocode({
        params: {
          address,
          key: apiKey,
        },
      });

      const result = response.data.results[0];
      if (!result) {
        this.logger.warn(`No geocoding results found for address: ${address}`);
        throw new NotFoundException(
          `No geocoding results found for address: ${address}`,
        );
      }

      const geometry = result.geometry;
      const addressComponents = result.address_components;

      if (!geometry || !geometry.location || !addressComponents) {
        this.logger.error(
          `Incomplete geocoding data for address: ${address}. Received: ${JSON.stringify(result)}`,
        );
        throw new InternalServerErrorException(
          `Incomplete geocoding data received for address: ${address}`,
        );
      }

      let city = '';
      let department = '';

      for (const component of addressComponents) {
        if ((component.types as string[]).includes('locality')) {
          city = component.long_name;
        }
        if (
          (component.types as string[]).includes('administrative_area_level_1')
        ) {
          department = component.long_name;
        }
      }

      const structuredAddress = {
        lat: geometry.location.lat,
        lng: geometry.location.lng,
        city: city,
        department: department,
      };

      this.logger.log(
        `Successfully geocoded address '${address}' to: ${JSON.stringify(structuredAddress)}`,
      );
      return structuredAddress;
    } catch (error) {
      this.logger.error(
        `Error in geocoding process for address '${address}': ${error.message}`,
        error.stack,
      );
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `An external error occurred while trying to geocode address: ${address}`,
      );
    }
  }

  async reverseGeocode(lat: number, lng: number) {
    const apiKey = this.configService.get<string>('GOOGLE_MAPS_API_KEY');
    if (!apiKey)
      throw new InternalServerErrorException('API Key no configurada');

    try {
      const response = await this.googleMapsClient.reverseGeocode({
        params: {
          latlng: `${lat},${lng}`,
          key: apiKey,
        },
      });

      return response.data.results[0];
    } catch (error) {
      if (error instanceof Error) {
        console.error('Error en Reverse Geocode:', error.message);
      } else {
        console.error('An unknown error occurred in Reverse Geocode:', error);
      }
      throw new InternalServerErrorException(
        'Error en geocodificación inversa',
      );
    }
  }

  async calculateRouteWithWaypoints(dto: {
    origin: string;
    destination: string;
    waypoints?: string[];
  }): Promise<RouteResponseDto> {
    // Return DTO
    const apiKey = this.configService.get<string>('GOOGLE_MAPS_API_KEY');
    if (!apiKey)
      throw new InternalServerErrorException('API Key no configurada');

    // Validación de entradas vacías o nulas
    if (
      !dto.origin ||
      typeof dto.origin !== 'string' ||
      dto.origin.trim() === ''
    ) {
      throw new NotFoundException('El campo origin no puede estar vacío.');
    }
    if (
      !dto.destination ||
      typeof dto.destination !== 'string' ||
      dto.destination.trim() === ''
    ) {
      throw new NotFoundException('El campo destination no puede estar vacío.');
    }
    if (dto.waypoints && !Array.isArray(dto.waypoints)) {
      throw new NotFoundException(
        'El campo waypoints debe ser un arreglo de strings.',
      );
    }
    if (
      dto.waypoints &&
      dto.waypoints.some((w) => !w || typeof w !== 'string' || w.trim() === '')
    ) {
      throw new NotFoundException(
        'Todos los waypoints deben ser strings no vacíos.',
      );
    }

    // Geocode all addresses first
    const geocodeOrThrow = async (address: string, label: string) => {
      try {
        const geo = await this.geocodeAddress(address);
        if (
          !geo ||
          typeof geo.lat !== 'number' ||
          typeof geo.lng !== 'number'
        ) {
          throw new Error(`No se pudo geocodificar la dirección: ${address}`);
        }
        return `${geo.lat},${geo.lng}`;
      } catch (e) {
        this.logger.error(
          `Error geocodificando ${label}: ${address} - ${e.message}`,
        );
        throw new InternalServerErrorException(
          `No se pudo geocodificar la dirección de ${label}: ${address}`,
        );
      }
    };

    const originLatLng = await geocodeOrThrow(dto.origin, 'origen');
    const destinationLatLng = await geocodeOrThrow(dto.destination, 'destino');
    let waypointsLatLng: string[] = [];
    if (Array.isArray(dto.waypoints) && dto.waypoints.length > 0) {
      waypointsLatLng = await Promise.all(
        dto.waypoints.map((w, i) => geocodeOrThrow(w, `waypoint ${i + 1}`)),
      );
    }
    // Siempre pasar un array (vacío si no hay waypoints)
    const googleMapsWaypoints = Array.isArray(waypointsLatLng)
      ? waypointsLatLng
      : [];

    try {
      const response = await this.googleMapsClient.directions({
        params: {
          origin: originLatLng,
          destination: destinationLatLng,
          waypoints: googleMapsWaypoints, // Siempre array
          mode: TravelMode.driving,
          key: apiKey,
        },
      });

      // Defensive: check status
      if (response.data.status !== 'OK') {
        this.logger.error(
          `Google Maps Directions API error (waypoints): ${response.data.status} - ${response.data.error_message || ''}`,
        );
        throw new NotFoundException(
          `No se pudo calcular la ruta (waypoints): ${response.data.status} ${response.data.error_message || ''}`,
        );
      }
      const routes = response.data.routes;
      if (!routes || !Array.isArray(routes) || routes.length === 0) {
        this.logger.error(
          'No se encontraron rutas en la respuesta (waypoints):',
          JSON.stringify(response.data),
        );
        throw new NotFoundException(
          'No se encontraron rutas en la respuesta (waypoints).',
        );
      }
      const route = routes[0];
      if (!route) {
        this.logger.error(
          'No se encontró una ruta entre los puntos dados. Respuesta:',
          JSON.stringify(response.data),
        );
        throw new NotFoundException(
          'No se encontró una ruta entre los puntos dados.',
        );
      }
      if (
        !route.legs ||
        !Array.isArray(route.legs) ||
        route.legs.length === 0
      ) {
        this.logger.error(
          'La ruta encontrada no contiene tramos (legs). Route object:',
          JSON.stringify(route),
        );
        throw new NotFoundException(
          'La ruta encontrada no contiene tramos (legs).',
        );
      }
      if (!route.overview_polyline || !route.overview_polyline.points) {
        this.logger.error(
          'La ruta encontrada no contiene overview_polyline. Route object:',
          JSON.stringify(route),
        );
        throw new NotFoundException(
          'La ruta encontrada no contiene overview_polyline.',
        );
      }
      // Optionally, log the full route object for debugging
      // this.logger.debug('Full route object:', JSON.stringify(route));
      const leg = route.legs[0];
      return {
        distance: leg.distance,
        duration: leg.duration,
        polyline: route.overview_polyline.points,
      };
    } catch (error) {
      this.logger.error('Stack trace:', error?.stack);
      if (error instanceof Error) {
        this.logger.error(
          'Error calculando ruta con waypoints:',
          error.message,
        );
      } else {
        this.logger.error(
          'An unknown error occurred while calculating route with waypoints:',
          error,
        );
      }
      // If the error is already an HttpException, rethrow it
      if (
        error instanceof InternalServerErrorException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Error calculando ruta');
    }
  }

  async getAddressFromService(
    serviceUrl: string,
    id: string,
    addressField: string,
    serviceName: string,
  ): Promise<string> {
    try {
      this.logger.log(`Fetching address from ${serviceName} for ID: ${id}`);
      const response = await firstValueFrom(
        this.httpService.get(`${serviceUrl}/${id}`),
      );
      if (response.data && response.data[addressField]) {
        this.logger.log(
          `Address found for ${id} in ${serviceName}: ${response.data[addressField]}`,
        );
        return response.data[addressField];
      }
      this.logger.warn(
        `Address field '${addressField}' not found for ${id} in ${serviceName}. Response: ${JSON.stringify(
          response.data,
        )}`,
      );
      throw new InternalServerErrorException(
        `Could not retrieve address from ${serviceName}.`,
      );
    } catch (error) {
      this.logger.error(
        `Error fetching address from ${serviceName} for ID ${id}: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException(
        `Failed to fetch address from ${serviceName}.`,
      );
    }
  }

  async calculateOrchestratedRoute(
    orchestratedRouteDto: OrchestratedRouteRequestDto,
  ): Promise<RouteResponseDto> {
    const { orderId, warehouseId } = orchestratedRouteDto;

    // URLs for Orders and Inventory services - these should ideally come from config
    // For now, using placeholders. Replace with actual URLs or ConfigService values.
    const ORDERS_SERVICE_URL =
      this.configService.get<string>('ORDERS_SERVICE_URL') ||
      'http://localhost:3001/orders'; // Example URL
    const INVENTORY_SERVICE_URL =
      this.configService.get<string>('INVENTORY_SERVICE_URL') ||
      'http://localhost:3004/warehouses'; // Example URL for warehouses in inventory

    this.logger.log(
      `Calculating orchestrated route for orderId: ${orderId} and warehouseId: ${warehouseId}`,
    );

    // Fetch destination address from Orders service
    // Assuming the order details endpoint is /orders/:orderId and returns an object with a 'deliveryAddress' field
    const destinationAddress = await this.getAddressFromService(
      ORDERS_SERVICE_URL,
      orderId,
      'deliveryAddress',
      'OrdersService',
    );

    // Fetch origin address from Inventory/Warehouse service
    // Assuming the warehouse details endpoint is /warehouses/:warehouseId and returns an object with an 'address' field
    const originAddress = await this.getAddressFromService(
      INVENTORY_SERVICE_URL,
      warehouseId,
      'address',
      'InventoryService (Warehouse)',
    );

    this.logger.log(
      `Origin: ${originAddress}, Destination: ${destinationAddress}`,
    );

    // Now use these addresses to calculate the route
    const routeRequestDto: CalculateRouteDto = {
      origin: originAddress,
      destination: destinationAddress,
    };

    return this.calculateRoute(routeRequestDto);
  }

  async getLiveDealerLocations(): Promise<
    Array<{ userId: string; lat: number; lng: number; lastUpdate: number }>
  > {
    this.logger.log('Fetching live dealer locations via AppService');
    return this.geolocationGateway.getCurrentlyOnlineDealers();
  }
}
