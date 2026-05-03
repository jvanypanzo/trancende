import { HealthService } from './health.service';
export declare class HealthResolver {
    private healthService;
    constructor(healthService: HealthService);
    health(): Promise<string>;
}
