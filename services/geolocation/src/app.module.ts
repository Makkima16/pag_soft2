import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios'; // Added HttpModule
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GeolocationGateway } from './geolocation.gateway';
import {
  LocationUpdate,
  LocationUpdateSchema,
} from './schemas/location-update.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      { name: LocationUpdate.name, schema: LocationUpdateSchema },
    ]),
    HttpModule, // Added HttpModule to imports
  ],
  controllers: [AppController],
  providers: [AppService, GeolocationGateway],
})
export class AppModule {}
