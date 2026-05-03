interface HealthStatus {
    status: string;
    timestamp: Date;
    uptime: number;
    environment: string;
}
export declare class HealthService {
    private startTime;
    getHealth(): HealthStatus;
}
export {};
