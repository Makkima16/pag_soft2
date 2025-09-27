import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  enableShutdownHooks(): void {
    // Use a void-returning function to avoid @typescript-eslint/no-misused-promises
    (
      this as unknown as {
        $on(event: string, cb: (...args: any[]) => void): void;
      }
    ).$on('beforeExit', () => {
      void this.$disconnect();
    });
  }
}
