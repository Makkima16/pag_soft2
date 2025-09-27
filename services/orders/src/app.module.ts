// C:\universidad\Ingenieria_de_Software_2\proyecto_final\dashroute\services\orders\src\app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; // <--- IMPORTA ESTO
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { OrderModule } from './order/order.module';
import { DealerAssignmentModule } from './dealer-assignment/dealer-assignment.module';
// Probablemente también necesites un PrismaModule si lo tienes separado
// import { PrismaModule } from './prisma/prisma.module'; // Ejemplo si tienes PrismaModule

@Module({
  imports: [
    ConfigModule.forRoot({ // <--- AÑADE ESTO
      isGlobal: true,      // Para que las variables estén disponibles en todo el servicio
      envFilePath: '.env', // Especifica que lea el archivo .env de la raíz de este servicio
    }),
    OrderModule,
    DealerAssignmentModule,
    // PrismaModule, // Si tienes un PrismaModule, también impórtalo aquí
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}