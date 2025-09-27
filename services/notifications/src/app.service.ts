import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth(): string {
    throw new Error('Sentry works!.');
  }
}
