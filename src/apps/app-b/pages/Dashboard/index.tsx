import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Card, Col, Row, Statistic } from 'antd';
import React from 'react';

const DashboardPage: React.FC = () => {
  return (
    <PageContainer
      title="Dashboard"
      subTitle="Analytics overview and key metrics"
    >
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Active Users"
              value={11.28}
              precision={2}
              valueStyle={{ color: '#3f8600' }}
              prefix={<ArrowUpOutlined />}
              suffix="%"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Revenue"
              value={9.3}
              precision={2}
              valueStyle={{ color: '#cf1322' }}
              prefix={<ArrowDownOutlined />}
              suffix="%"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Sessions" value={1128} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Conversion Rate" value={93} suffix="%" />
          </Card>
        </Col>
      </Row>

      <Card title="Welcome to App B" style={{ marginTop: 16 }}>
        <p>
          This is App B - Analytics Dashboard. This app demonstrates the
          multi-app architecture where each app is completely independent with
          its own routing, state management, and business logic.
        </p>
        <p>
          App B uses the shared authentication infrastructure to ensure users
          are authenticated, and the shared HTTP client for API calls, but
          maintains its own unique functionality and user interface.
        </p>
      </Card>
    </PageContainer>
  );
};

export default DashboardPage;
