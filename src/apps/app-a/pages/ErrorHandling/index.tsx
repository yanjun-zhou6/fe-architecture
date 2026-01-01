import { runWithErrorHandling } from '@/shared/utils/errors';
import {
  CriticalError,
  NetworkError,
  UserError,
} from '@/shared/utils/errors/errorTypes';
import { invariant } from '@/shared/utils/errors/invariant';
import { Alert, Button, Card, Divider, Space, Typography } from 'antd';
import { useState } from 'react';

const { Title, Paragraph, Text } = Typography;

interface User {
  id: string;
  points?: number;
}

const ErrorHandlingDemo: React.FC = () => {
  const [score, setScore] = useState<number | undefined>();
  const [loading, setLoading] = useState(false);

  const calculateScore = (user: User) => {
    invariant(user, 'USER_MISSING', 'User object is required');

    if (!user.points) {
      throw new UserError(
        'Points property missing on user object',
        'Your points data is unavailable. Please refresh.',
      );
    }

    return user.points * 2;
  };

  const simulateNetworkError = async () => {
    // Simulate network delay
    // eslint-disable-next-line no-promise-executor-return
    await new Promise((resolve) => setTimeout(resolve, 1000));
    throw new NetworkError('Failed to fetch data from server');
  };

  const simulateCriticalError = () => {
    throw new CriticalError('Database connection failed');
  };

  const handleErrorDemo = async (
    errorType: 'user' | 'network' | 'critical' | 'success',
  ) => {
    setLoading(true);

    const result = await runWithErrorHandling(async () => {
      switch (errorType) {
        case 'user':
          return calculateScore({ id: '2' }); // Missing user - will trigger UserError
        case 'network':
          return await simulateNetworkError();
        case 'critical':
          return simulateCriticalError();
        case 'success':
          return calculateScore({ id: '123', points: 50 });
        default:
          throw new Error('Unknown error type');
      }
    });

    if (result !== undefined) {
      setScore(result);
    }

    setLoading(false);
  };

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>Error Handling Architecture Demo</Title>

      <Alert
        message="Error Handling Rules"
        description={
          <div>
            <p>
              <strong>1.</strong> Throw error if you want to stop processing
              ahead of time as make no sense to continue (alert/invariant).
            </p>
            <p>
              <strong>2.</strong> Catch error if you want to continue processing
              as it should be restored.
            </p>
            <p>
              <strong>3.</strong> Other cases except above, you do not need to
              do anything.
            </p>
          </div>
        }
        type="info"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      <Card title="Error Types Demo" style={{ marginBottom: '24px' }}>
        <Paragraph>
          This demo showcases different types of errors and how they are
          handled:
        </Paragraph>

        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <Text strong>User Error:</Text>
            <Paragraph>
              Errors caused by user input or missing data. Shows user-friendly
              messages.
            </Paragraph>
            <Button
              type="primary"
              loading={loading}
              onClick={() => handleErrorDemo('user')}
            >
              Trigger User Error
            </Button>
          </div>

          <Divider />

          <div>
            <Text strong>Network Error:</Text>
            <Paragraph>
              Errors related to network requests or API calls.
            </Paragraph>
            <Button
              type="primary"
              loading={loading}
              onClick={() => handleErrorDemo('network')}
            >
              Trigger Network Error
            </Button>
          </div>

          <Divider />

          <div>
            <Text strong>Critical Error:</Text>
            <Paragraph>
              System-level errors that require immediate attention.
            </Paragraph>
            <Button
              type="primary"
              danger
              loading={loading}
              onClick={() => handleErrorDemo('critical')}
            >
              Trigger Critical Error
            </Button>
          </div>

          <Divider />

          <div>
            <Text strong>Success Case:</Text>
            <Paragraph>Normal execution without errors.</Paragraph>
            <Button
              type="primary"
              style={{ backgroundColor: '#52c41a' }}
              loading={loading}
              onClick={() => handleErrorDemo('success')}
            >
              Calculate Score (Success)
            </Button>
          </div>
        </Space>

        {score !== undefined && (
          <Alert
            message="Success!"
            description={`Calculated score: ${score}`}
            type="success"
            showIcon
            style={{ marginTop: '16px' }}
          />
        )}
      </Card>

      <Card title="Error Architecture Overview">
        <Paragraph>
          The error handling system captures all errors at the UI level and
          determines whether to:
        </Paragraph>
        <ul>
          <li>Show an error message to the user</li>
          <li>Log the error to the server or console</li>
          <li>Take appropriate action based on error type</li>
        </ul>
        <Paragraph>
          This eliminates the effects of IO system interactions (network,
          database, etc.) making our system more maintainable and testable.
        </Paragraph>
      </Card>
    </div>
  );
};

export default ErrorHandlingDemo;
