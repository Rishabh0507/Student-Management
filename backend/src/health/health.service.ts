export type HealthResponse = {
  status: 'ok';
  timestamp: string;
  uptime: number;
  environment: string;
};

export class HealthService {
  check(): HealthResponse {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV ?? 'development',
    };
  }
}
