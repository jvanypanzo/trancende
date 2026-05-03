import { Injectable } from '@nestjs/common';

interface HealthStatus {
  status: string;
  timestamp: Date;
  uptime: number;
  environment: string;
}

@Injectable()
export class HealthService {
  private startTime = Date.now();

  getHealth(): HealthStatus {
    return {
      status: 'healthy',
      timestamp: new Date(),
      uptime: (Date.now() - this.startTime) / 1000,
      environment: process.env.NODE_ENV || 'development',
    };
  }
}
