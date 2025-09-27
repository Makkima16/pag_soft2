import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { AppService } from './app.service';
import { CalculateRouteDto } from './dto/calculate-route.dto';
import { RouteResponseDto } from './interfaces/route-response.interface';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiProperty,
} from '@nestjs/swagger';
import { CalculateDistanceMatrixDto } from './dto/calculate-distance-matrix.dto';
import { GeocodeAddressDto } from './dto/geocode-address.dto';
import { ReverseGeocodeDto } from './dto/reverse-geocode.dto';
import { CalculateRouteWaypointsDto } from './dto/calculate-route-waypoints.dto';
import { OrchestratedRouteRequestDto } from './dto/orchestrated-route.dto'; // Corrected DTO import name
import { LiveDealerLocationDto } from './dto/live-dealer-location.dto';

@ApiTags('geolocation')
@Controller('geolocation')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('route')
  @ApiOperation({
    summary: 'Calculate a route between an origin and a destination',
  })
  @ApiBody({ type: CalculateRouteDto })
  @ApiResponse({
    status: 201,
    description: 'The route has been successfully calculated.',
    type: RouteResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({ status: 500, description: 'Internal Server Error.' })
  calculateRoute(
    @Body() calculateRouteDto: CalculateRouteDto,
  ): Promise<RouteResponseDto> {
    return this.appService.calculateRoute(calculateRouteDto);
  }

  @Post('distance-matrix')
  @ApiOperation({
    summary:
      'Calculate a distance matrix between multiple origins and destinations',
  })
  @ApiBody({ type: CalculateDistanceMatrixDto })
  @ApiResponse({
    status: 201,
    description: 'The distance matrix has been successfully calculated.',
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({ status: 500, description: 'Internal Server Error.' })
  async calculateDistanceMatrix(
    @Body() calculateDistanceMatrixDto: CalculateDistanceMatrixDto,
  ) {
    return this.appService.calculateDistanceMatrix(
      calculateDistanceMatrixDto.origins,
      calculateDistanceMatrixDto.destinations,
    );
  }

  @Get('geocode')
  @ApiOperation({ summary: 'Geocode an address' })
  @ApiResponse({
    status: 200,
    description: 'The address has been successfully geocoded.',
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({ status: 500, description: 'Internal Server Error.' })
  async geocodeAddress(@Query() geocodeAddressDto: GeocodeAddressDto) {
    return this.appService.geocodeAddress(geocodeAddressDto.address);
  }

  @Get('reverse-geocode')
  @ApiOperation({ summary: 'Reverse geocode coordinates to an address' })
  @ApiResponse({
    status: 200,
    description: 'The coordinates have been successfully reverse geocoded.',
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({ status: 500, description: 'Internal Server Error.' })
  async reverseGeocode(@Query() reverseGeocodeDto: ReverseGeocodeDto) {
    return this.appService.reverseGeocode(
      reverseGeocodeDto.lat,
      reverseGeocodeDto.lng,
    );
  }

  @Post('route-waypoints')
  @ApiOperation({ summary: 'Calculate a route with waypoints' })
  @ApiBody({ type: CalculateRouteWaypointsDto })
  @ApiResponse({
    status: 201,
    description: 'The route with waypoints has been successfully calculated.',
    type: RouteResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @ApiResponse({ status: 500, description: 'Internal Server Error.' })
  async calculateRouteWithWaypoints(
    @Body() calculateRouteWaypointsDto: CalculateRouteWaypointsDto,
  ): Promise<RouteResponseDto> {
    return this.appService.calculateRouteWithWaypoints(
      calculateRouteWaypointsDto,
    );
  }

  @Post('route-addresses')
  @ApiOperation({
    summary:
      'Calculate a route between an origin address and a destination address',
    description:
      'Receives an origin address (e.g., warehouse) and a destination address (e.g., order delivery location) and returns the calculated route.',
  })
  @ApiBody({ type: CalculateRouteDto })
  @ApiResponse({
    status: 201,
    description:
      'The route based on addresses has been successfully calculated.',
    type: RouteResponseDto,
  })
  @ApiResponse({
    status: 400,
    description:
      'Bad Request. Ensure origin and destination addresses are provided.',
  })
  @ApiResponse({ status: 500, description: 'Internal Server Error.' })
  calculateRouteByAddresses(
    @Body() calculateRouteDto: CalculateRouteDto,
  ): Promise<RouteResponseDto> {
    // Reuses the existing DTO and service method which can handle addresses
    return this.appService.calculateRoute(calculateRouteDto);
  }

  @Post('orchestrated-route')
  @ApiOperation({
    summary:
      'Calculate a route by fetching origin and destination addresses from other services',
    description:
      'Receives an orderId and warehouseId, fetches the corresponding addresses from the Orders and Inventory services, and then calculates the route.',
  })
  @ApiBody({ type: OrchestratedRouteRequestDto })
  @ApiResponse({
    status: 201,
    description: 'The orchestrated route has been successfully calculated.',
    type: RouteResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request. Ensure orderId and warehouseId are provided.',
  })
  @ApiResponse({
    status: 404,
    description: 'Order or Warehouse not found, or address missing.',
  })
  @ApiResponse({
    status: 500,
    description:
      'Internal Server Error or failed to communicate with other services.',
  })
  calculateOrchestratedRoute(
    @Body() orchestratedRouteDto: OrchestratedRouteRequestDto,
  ): Promise<RouteResponseDto> {
    return this.appService.calculateOrchestratedRoute(orchestratedRouteDto);
  }

  @Get('dealers/live-locations')
  @ApiOperation({ summary: 'Get live locations of all online dealers' })
  @ApiResponse({
    status: 200,
    description: 'A list of online dealers and their current locations.',
    type: [LiveDealerLocationDto], // Use the DTO for the response type
  })
  @ApiResponse({ status: 500, description: 'Internal Server Error.' })
  async getLiveDealerLocations(): Promise<LiveDealerLocationDto[]> {
    return this.appService.getLiveDealerLocations();
  }
}
