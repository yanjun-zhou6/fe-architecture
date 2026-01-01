import { PageContainer } from '@ant-design/pro-components';
import { Card, Table, Tag } from 'antd';
import React, { useEffect, useState } from 'react';

interface AnalyticsData {
  id: string;
  metric: string;
  value: number;
  trend: 'up' | 'down' | 'stable';
  category: string;
}

const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Simulate API call using shared HTTP client
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        // This would normally be a real API call
        // const response = await HTTPClient.get<AnalyticsData[]>('/analytics');

        // Mock data for demonstration
        const mockData: AnalyticsData[] = [
          {
            id: '1',
            metric: 'Page Views',
            value: 12543,
            trend: 'up',
            category: 'Traffic',
          },
          {
            id: '2',
            metric: 'Bounce Rate',
            value: 23.5,
            trend: 'down',
            category: 'Engagement',
          },
          {
            id: '3',
            metric: 'Session Duration',
            value: 245,
            trend: 'up',
            category: 'Engagement',
          },
          {
            id: '4',
            metric: 'Conversion Rate',
            value: 4.2,
            trend: 'stable',
            category: 'Sales',
          },
        ];

        setData(mockData);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const columns = [
    {
      title: 'Metric',
      dataIndex: 'metric',
      key: 'metric',
    },
    {
      title: 'Value',
      dataIndex: 'value',
      key: 'value',
    },
    {
      title: 'Trend',
      dataIndex: 'trend',
      key: 'trend',
      render: (trend: string) => {
        const color =
          trend === 'up' ? 'green' : trend === 'down' ? 'red' : 'blue';
        return <Tag color={color}>{trend.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
    },
  ];

  return (
    <PageContainer
      title="Analytics"
      subTitle="Detailed analytics and performance metrics"
    >
      <Card title="Analytics Data">
        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          pagination={false}
        />
      </Card>

      <Card title="About Analytics" style={{ marginTop: 16 }}>
        <p>
          This analytics page demonstrates how App B can use the shared HTTP
          client infrastructure while maintaining its own business logic and
          data management.
        </p>
        <p>
          The HTTPClient automatically handles authentication tokens and
          provides consistent error handling across all apps in the monorepo.
        </p>
      </Card>
    </PageContainer>
  );
};

export default AnalyticsPage;
