import { Resolver, Query } from '@nestjs/graphql';
import { HealthService } from './health.service';
import { Public } from '@common/decorators/public.decorator';

interface HealthStatus {
  status: string;
  timestamp: Date;
  uptime: number;
  environment: string;
}

@Resolver()
export class HealthResolver {
  constructor(private healthService: HealthService) {}

  @Public()
  @Query(() => String)
  async health(): Promise<string> {
    const status = this.healthService.getHealth();
    return JSON.stringify(status);
  }
}
