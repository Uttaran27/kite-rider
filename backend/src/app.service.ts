import { Injectable } from '@nestjs/common';

const MONGO_STATES: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

@Injectable()
export class AppService {
  getHealth(mongoReadyState: number) {
    return {
      success: true,
      message: 'Kite Rider API is running',
      data: {
        service: 'kite-rider-api',
        version: '0.0.1',
        mongo: MONGO_STATES[mongoReadyState] ?? 'unknown',
      },
    };
  }
}
