import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type LocationUpdateDocument = LocationUpdate & Document;

@Schema({ timestamps: true }) // timestamps: true añade createdAt y updatedAt automáticamente
export class LocationUpdate {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true, index: true }) // Indexar orderId puede ser útil para búsquedas
  orderId: string;

  @Prop({ required: true })
  lat: number;

  @Prop({ required: true })
  lng: number;

  @Prop({ required: true, default: Date.now })
  timestamp: Date; // Cambiado a Date para mejor manejo en MongoDB
}

export const LocationUpdateSchema =
  SchemaFactory.createForClass(LocationUpdate);
