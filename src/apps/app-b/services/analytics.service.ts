// App B specific analytics service
import { HTTPClient } from '@/shared/http';
import {
  AnalyticsData,
  DashboardMetrics,
  Report,
  ReportGenerationRequest,
} from '../domain/models';

export class AnalyticsService {
  static async getDashboardMetrics(): Promise<DashboardMetrics> {
    return HTTPClient.get<DashboardMetrics>('/app-b/dashboard/metrics');
  }

  static async getAnalyticsData(dateRange?: {
    start: string;
    end: string;
  }): Promise<AnalyticsData[]> {
    const params = dateRange
      ? `?start=${dateRange.start}&end=${dateRange.end}`
      : '';
    return HTTPClient.get<AnalyticsData[]>(`/app-b/analytics${params}`);
  }

  static async getReports(): Promise<Report[]> {
    return HTTPClient.get<Report[]>('/app-b/reports');
  }

  static async generateReport(
    request: ReportGenerationRequest,
  ): Promise<Report> {
    return HTTPClient.post<Report>('/app-b/reports/generate', request);
  }

  static async downloadReport(reportId: string): Promise<Blob> {
    // This would return a blob for file download
    const response = await fetch(`/api/app-b/reports/${reportId}/download`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to download report');
    }

    return response.blob();
  }
}
