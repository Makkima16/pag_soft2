import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class CalculateDistanceMatrixDto {
  @ApiProperty({
    description: 'Array of origin addresses or coordinates',
    example: ['New York, NY', '40.7128,-74.0060'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  origins: string[];

  @ApiProperty({
    description: 'Array of destination addresses or coordinates',
    example: ['Los Angeles, CA', 'San Francisco, CA'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  destinations: string[];
}
