import {
  useAsyncCallback,
  useAsyncOperation,
  useEffectWithErrorHandling,
  useErrorSafeHandlers,
  useSyncCallback,
  withErrorHandling,
} from '@/shared/utils/errors';
import {
  CriticalError,
  NetworkError,
  UserError,
} from '@/shared/utils/errors/errorTypes';
import {
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  LoadingOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Input,
  Row,
  Space,
  Tag,
  Timeline,
  Typography,
} from 'antd';
import React, { useState } from 'react';

const { Title, Paragraph, Text } = Typography;

// Example component that benefits from withErrorHandling HOC
const RiskyButton = ({ onClick, onMouseEnter, children, ...props }: any) => (
  <Button onClick={onClick} onMouseEnter={onMouseEnter} {...props}>
    {children}
  </Button>
);

const SafeRiskyButton = withErrorHandling(RiskyButton);

const ReactHooksDemo: React.FC = () => {
  const [logs, setLogs] = useState<
    Array<{ time: string; message: string; type: 'success' | 'error' | 'info' }>
  >([]);
  const [inputValue, setInputValue] = useState('');
  const [effectCounter, setEffectCounter] = useState(0);

  const addLog = (
    message: string,
    type: 'success' | 'error' | 'info' = 'info',
  ) => {
    setLogs((prev) => [
      ...prev,
      {
        time: new Date().toLocaleTimeString(),
        message,
        type,
      },
    ]);
  };

  // Example 1: useEffectWithErrorHandling
  useEffectWithErrorHandling(async () => {
    addLog('Effect with error handling executed', 'success');

    // Simulate potential error in effect (10% chance)
    if (Math.random() > 0.9) {
      throw new NetworkError('Random effect error occurred');
    }

    // Simulate async work
    await new Promise<void>((resolve) => {
      setTimeout(() => resolve(), 100);
    });
    addLog('Effect completed successfully', 'success');
  }, [effectCounter]);

  // Example 2: useAsyncCallback for async event handlers
  const handleAsyncOperation = useAsyncCallback(
    async (operationType: string) => {
      addLog(`Starting async operation: ${operationType}`, 'info');

      // Simulate async work
      await new Promise<void>((resolve) => {
        setTimeout(() => resolve(), 1500);
      });

      // Simulate different error scenarios
      const random = Math.random();
      if (operationType === 'network' || random > 0.8) {
        throw new NetworkError('Simulated network failure');
      } else if (operationType === 'user' || random > 0.6) {
        throw new UserError(
          'User operation failed',
          'Please check your input and try again',
        );
      } else if (operationType === 'critical' || random > 0.4) {
        throw new CriticalError('Critical system error occurred');
      }

      addLog(
        `Async operation "${operationType}" completed successfully`,
        'success',
      );
      return `Result from ${operationType}`;
    },
    [],
  );

  // Example 3: useSyncCallback for sync event handlers
  const handleSyncOperation = useSyncCallback(
    (operation: string) => {
      addLog(`Sync operation: ${operation}`, 'info');

      if (!inputValue.trim()) {
        throw new UserError(
          'Input validation failed',
          'Please enter some text before proceeding',
        );
      }

      if (inputValue.toLowerCase().includes('error')) {
        throw new UserError(
          'Invalid input detected',
          'Input cannot contain the word "error"',
        );
      }

      addLog(`Processed input: "${inputValue}" for ${operation}`, 'success');
    },
    [inputValue],
  );

  // Example 4: useAsyncOperation hook for complex async operations
  const { loading, data, error, execute } = useAsyncOperation<string>();

  const handleComplexOperation = () => {
    addLog('Starting complex async operation with state management', 'info');

    execute(async () => {
      // Simulate complex async work
      await new Promise<void>((resolve) => {
        setTimeout(() => resolve(), 2000);
      });

      const random = Math.random();
      if (random > 0.7) {
        throw new CriticalError('Complex operation failed due to system error');
      } else if (random > 0.4) {
        throw new NetworkError('Network timeout during complex operation');
      }

      const result = `Complex operation completed at ${new Date().toLocaleTimeString()}`;
      addLog('Complex operation succeeded', 'success');
      return result;
    });
  };

  // Example 5: useErrorSafeHandlers for multiple handlers
  const handlers = useErrorSafeHandlers({
    handleClick: (buttonName: string) => {
      addLog(`Safe click handler: ${buttonName}`, 'info');

      if (Math.random() > 0.7) {
        throw new UserError(
          'Click handler error',
          `Failed to handle click on ${buttonName}`,
        );
      }

      addLog(`Click on ${buttonName} handled safely`, 'success');
    },

    handleMouseEnter: (buttonName: string) => {
      addLog(`Mouse entered: ${buttonName}`, 'info');
    },

    handleAsyncClick: async (buttonName: string) => {
      addLog(`Async click handler: ${buttonName}`, 'info');

      await new Promise<void>((resolve) => {
        setTimeout(() => resolve(), 800);
      });

      if (Math.random() > 0.6) {
        throw new NetworkError(`Async operation failed for ${buttonName}`);
      }

      addLog(`Async click on ${buttonName} completed`, 'success');
    },
  });

  const clearLogs = () => setLogs([]);

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Title level={2}>React Error Handling Utilities Demo</Title>

      <Alert
        message="Interactive Demo"
        description="This page demonstrates all React error handling utilities. Click buttons to see how errors are handled automatically without manual wrapping."
        type="info"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      <Row gutter={[16, 16]}>
        {/* Left Column - Controls */}
        <Col xs={24} lg={14}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {/* Example 1: useEffectWithErrorHandling */}
            <Card title="1. useEffectWithErrorHandling" size="small">
              <Paragraph>
                Effects run with automatic error handling. The effect runs on
                mount and when counter changes.
              </Paragraph>
              <Space>
                <Button
                  icon={<PlayCircleOutlined />}
                  onClick={() => setEffectCounter((prev) => prev + 1)}
                >
                  Trigger Effect (Counter: {effectCounter})
                </Button>
                <Tag color="blue">Automatic on mount & counter change</Tag>
              </Space>
            </Card>

            {/* Example 2: useAsyncCallback */}
            <Card title="2. useAsyncCallback" size="small">
              <Paragraph>
                Async callbacks automatically wrapped with error handling.
              </Paragraph>
              <Space wrap>
                <Button
                  type="primary"
                  loading={false}
                  onClick={() => handleAsyncOperation('success')}
                >
                  Success Case
                </Button>
                <Button danger onClick={() => handleAsyncOperation('network')}>
                  Network Error
                </Button>
                <Button onClick={() => handleAsyncOperation('user')}>
                  User Error
                </Button>
                <Button
                  type="dashed"
                  onClick={() => handleAsyncOperation('critical')}
                >
                  Critical Error
                </Button>
              </Space>
            </Card>

            {/* Example 3: useSyncCallback */}
            <Card title="3. useSyncCallback" size="small">
              <Paragraph>
                Sync callbacks with automatic error handling and input
                validation.
              </Paragraph>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Input
                  placeholder="Enter text (try 'error' to trigger validation)"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  style={{ width: '100%' }}
                />
                <Space>
                  <Button onClick={() => handleSyncOperation('validate')}>
                    Validate Input
                  </Button>
                  <Button onClick={() => handleSyncOperation('process')}>
                    Process Input
                  </Button>
                </Space>
              </Space>
            </Card>

            {/* Example 4: useAsyncOperation */}
            <Card title="4. useAsyncOperation" size="small">
              <Paragraph>
                Hook for managing async operations with loading state and error
                handling.
              </Paragraph>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Button
                  type="primary"
                  loading={loading}
                  icon={loading ? <LoadingOutlined /> : <PlayCircleOutlined />}
                  onClick={handleComplexOperation}
                  block
                >
                  {loading
                    ? 'Running Complex Operation...'
                    : 'Run Complex Operation'}
                </Button>

                {data && (
                  <Alert
                    message="Operation Success"
                    description={data}
                    type="success"
                    showIcon
                    icon={<CheckCircleOutlined />}
                  />
                )}

                {error && (
                  <Alert
                    message="Operation Failed"
                    description={error.message}
                    type="error"
                    showIcon
                    icon={<ExclamationCircleOutlined />}
                  />
                )}
              </Space>
            </Card>

            {/* Example 5: useErrorSafeHandlers */}
            <Card title="5. useErrorSafeHandlers" size="small">
              <Paragraph>
                Multiple handlers wrapped with error handling in one go.
              </Paragraph>
              <Space wrap>
                <Button
                  onClick={() => handlers.handleClick('Button A')}
                  onMouseEnter={() => handlers.handleMouseEnter('Button A')}
                >
                  Safe Click A
                </Button>
                <Button
                  onClick={() => handlers.handleClick('Button B')}
                  onMouseEnter={() => handlers.handleMouseEnter('Button B')}
                >
                  Safe Click B
                </Button>
                <Button
                  type="dashed"
                  onClick={() => handlers.handleAsyncClick('Async Button')}
                >
                  Safe Async Click
                </Button>
              </Space>
            </Card>

            {/* Example 6: withErrorHandling HOC */}
            <Card title="6. withErrorHandling HOC" size="small">
              <Paragraph>
                Higher-order component that automatically wraps all event
                handler props.
              </Paragraph>
              <Space>
                <SafeRiskyButton
                  type="primary"
                  onClick={() => {
                    addLog('HOC button clicked', 'info');
                    if (Math.random() > 0.6) {
                      throw new UserError(
                        'HOC button error',
                        'Button operation failed',
                      );
                    }
                    addLog('HOC button click handled safely', 'success');
                  }}
                  onMouseEnter={() => {
                    addLog('HOC button mouse enter', 'info');
                  }}
                >
                  HOC Wrapped Button
                </SafeRiskyButton>

                <Tag color="green">All event handlers auto-wrapped</Tag>
              </Space>
            </Card>
          </Space>
        </Col>

        {/* Right Column - Activity Log */}
        <Col xs={24} lg={10}>
          <Card
            title="Activity Log"
            size="small"
            extra={
              <Button size="small" onClick={clearLogs}>
                Clear Log
              </Button>
            }
            style={{ height: 'fit-content', maxHeight: '600px' }}
          >
            {logs.length === 0 ? (
              <Text type="secondary">
                No activity yet. Try the buttons on the left!
              </Text>
            ) : (
              <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                <Timeline
                  items={logs
                    .slice(-10)
                    .reverse()
                    .map((log, index) => ({
                      color:
                        log.type === 'success'
                          ? 'green'
                          : log.type === 'error'
                          ? 'red'
                          : 'blue',
                      children: (
                        <div key={index}>
                          <Text strong style={{ fontSize: '12px' }}>
                            {log.time}
                          </Text>
                          <br />
                          <Text style={{ fontSize: '13px' }}>
                            {log.message}
                          </Text>
                        </div>
                      ),
                    }))}
                />
                {logs.length > 10 && (
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    Showing last 10 entries ({logs.length} total)
                  </Text>
                )}
              </div>
            )}
          </Card>

          <Divider />

          {/* Code Examples */}
          <Card title="Code Examples" size="small">
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>Before (Manual Wrapping):</Text>
                <Text
                  code
                  style={{
                    display: 'block',
                    marginTop: '4px',
                    fontSize: '11px',
                    whiteSpace: 'pre-wrap',
                    backgroundColor: '#f5f5f5',
                    padding: '8px',
                    borderRadius: '4px',
                  }}
                >
                  {`const handleClick = useCallback(async () => {
  await runWithErrorHandling(() => doSomething());
}, []);`}
                </Text>
              </div>

              <div>
                <Text strong>After (Automatic):</Text>
                <Text
                  code
                  style={{
                    display: 'block',
                    marginTop: '4px',
                    fontSize: '11px',
                    whiteSpace: 'pre-wrap',
                    backgroundColor: '#f5f5f5',
                    padding: '8px',
                    borderRadius: '4px',
                  }}
                >
                  {`const handleClick = useAsyncCallback(async () => {
  await doSomething();
}, []);`}
                </Text>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Divider />

      {/* Summary */}
      <Card title="Summary" style={{ marginTop: '24px' }}>
        <Row gutter={16}>
          <Col span={12}>
            <Title level={4}>Benefits</Title>
            <ul>
              <li>No manual error wrapping needed</li>
              <li>Consistent error handling across components</li>
              <li>Automatic user-friendly error messages</li>
              <li>Proper React patterns and performance</li>
              <li>Full TypeScript support</li>
            </ul>
          </Col>
          <Col span={12}>
            <Title level={4}>Error Types Handled</Title>
            <Space direction="vertical">
              <Tag color="orange">UserError - User-friendly messages</Tag>
              <Tag color="red">NetworkError - Network failure messages</Tag>
              <Tag color="purple">CriticalError - System error messages</Tag>
              <Tag color="gray">Other Errors - Generic error messages</Tag>
            </Space>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default ReactHooksDemo;
