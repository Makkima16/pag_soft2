import { Module } from '@nestjs/common';
import { DepartamentController } from './departament.controller';
import { CityController } from './city.controller';
import { DepartamentService } from './departament.service';
import { CityService } from './city.service';

@Module({
  controllers: [DepartamentController, CityController],
  providers: [DepartamentService, CityService],
})
export class LocationModule {}
