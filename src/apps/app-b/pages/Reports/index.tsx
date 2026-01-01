import { DownloadOutlined, FileTextOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Button, Card, List, Typography } from 'antd';
import React from 'react';

const { Title, Paragraph } = Typography;

interface Report {
  id: string;
  title: string;
  description: string;
  type: string;
  lastGenerated: string;
}

const ReportsPage: React.FC = () => {
  const reports: Report[] = [
    {
      id: '1',
      title: 'Monthly Analytics Report',
      description: 'Comprehensive analytics data for the current month',
      type: 'PDF',
      lastGenerated: '2024-01-15',
    },
    {
      id: '2',
      title: 'User Engagement Summary',
      description: 'User behavior and engagement metrics',
      type: 'Excel',
      lastGenerated: '2024-01-14',
    },
    {
      id: '3',
      title: 'Revenue Analysis',
      description: 'Financial performance and revenue trends',
      type: 'PDF',
      lastGenerated: '2024-01-13',
    },
  ];

  const handleDownload = (reportId: string) => {
    console.log(`Downloading report ${reportId}`);
    // This would normally trigger a download using the shared HTTP client
  };

  return (
    <PageContainer
      title="Reports"
      subTitle="Generate and download analytics reports"
    >
      <Card title="Available Reports">
        <List
          itemLayout="horizontal"
          dataSource={reports}
          renderItem={(report) => (
            <List.Item
              actions={[
                <Button
                  key="download"
                  type="primary"
                  icon={<DownloadOutlined />}
                  onClick={() => handleDownload(report.id)}
                >
                  Download
                </Button>,
              ]}
            >
              <List.Item.Meta
                avatar={<FileTextOutlined style={{ fontSize: '24px' }} />}
                title={report.title}
                description={
                  <div>
                    <Paragraph>{report.description}</Paragraph>
                    <small>
                      Type: {report.type} | Last Generated:{' '}
                      {report.lastGenerated}
                    </small>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>

      <Card title="Report Generation" style={{ marginTop: 16 }}>
        <Title level={4}>Custom Reports</Title>
        <Paragraph>
          This reports section demonstrates App B&apos;s independent
          functionality while leveraging shared infrastructure for
          authentication and HTTP requests.
        </Paragraph>
        <Paragraph>
          Each app can have its own unique features and business logic while
          sharing common technical infrastructure like authentication and HTTP
          clients.
        </Paragraph>
        <Button type="primary" size="large">
          Generate New Report
        </Button>
      </Card>
    </PageContainer>
  );
};

export default ReportsPage;
