import {
  ApiOutlined,
  CodeOutlined,
  ExperimentOutlined,
} from '@ant-design/icons';
import { Card, Menu, Typography } from 'antd';
import React, { useState } from 'react';
import ErrorHandlingDemo from './index';
import ReactHooksDemo from './ReactHooksDemo';

const { Title } = Typography;

type DemoType = 'basic' | 'react-hooks';

const ErrorHandlingMain: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState<DemoType>('react-hooks');

  const menuItems = [
    {
      key: 'react-hooks',
      icon: <ApiOutlined />,
      label: 'React Hooks Demo',
    },
    {
      key: 'basic',
      icon: <ExperimentOutlined />,
      label: 'Basic Error Handling',
    },
  ];

  const renderDemo = () => {
    switch (activeDemo) {
      case 'react-hooks':
        return <ReactHooksDemo />;
      case 'basic':
        return <ErrorHandlingDemo />;
      default:
        return <ReactHooksDemo />;
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px', textAlign: 'center' }}>
        <Title level={1}>
          <CodeOutlined /> Error Handling Architecture
        </Title>
      </div>

      <Card style={{ marginBottom: '24px' }}>
        <Menu
          mode="horizontal"
          selectedKeys={[activeDemo]}
          items={menuItems}
          onClick={({ key }) => setActiveDemo(key as DemoType)}
          style={{
            justifyContent: 'center',
            borderBottom: 'none',
          }}
        />
      </Card>

      {renderDemo()}
    </div>
  );
};

export default ErrorHandlingMain;
