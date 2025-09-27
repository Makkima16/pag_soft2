import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigService } from '@nestjs/config';

describe('AppController', () => {
  let app: TestingModule; // Declarar app aquí para que esté disponible en las pruebas

  beforeEach(async () => {
    app = await Test.createTestingModule({
      // Asignar a la variable app declarada arriba
      controllers: [AppController],
      providers: [AppService, ConfigService],
    }).compile();
  });

  it('should be defined', () => {
    const controller = app.get<AppController>(AppController); // Utilizar app para obtener el controlador
    expect(controller).toBeDefined();
  });
});
