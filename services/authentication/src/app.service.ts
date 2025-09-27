import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getAPIHealth(): string {
    return 'OK';
  }
}
