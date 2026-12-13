export interface HealthStatus {
  status: 'ok';
  service: string;
  uptimeSeconds: number;
  timestamp: string;
}

export const getHealthStatus = (): HealthStatus => ({
  status: 'ok',
  service: 'ride-with-me-api',
  uptimeSeconds: Math.round(process.uptime()),
  timestamp: new Date().toISOString(),
});
