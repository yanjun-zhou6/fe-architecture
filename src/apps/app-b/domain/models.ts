// App B specific data models and domain logic

export interface DashboardMetrics {
  activeUsers: number;
  revenue: number;
  sessions: number;
  conversionRate: number;
}

export interface AnalyticsData {
  id: string;
  metric: string;
  value: number;
  trend: 'up' | 'down' | 'stable';
  category: string;
  timestamp: string;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  type: 'PDF' | 'Excel' | 'CSV';
  lastGenerated: string;
  size: number;
  downloadUrl?: string;
}

export interface ReportGenerationRequest {
  type: 'monthly' | 'weekly' | 'custom';
  dateRange: {
    start: string;
    end: string;
  };
  metrics: string[];
  format: 'PDF' | 'Excel' | 'CSV';
}
