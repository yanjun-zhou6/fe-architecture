import { AuthAPI } from '@/shared/auth/auth.api';
import { TokenStore } from '@/shared/auth/token.store';
import { history } from '@umijs/max';
import { Button, Card, Form, Input, message, Typography } from 'antd';
import React, { useState } from 'react';

const { Title } = Typography;

interface LoginForm {
  username: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: LoginForm) => {
    setLoading(true);
    try {
      const response = await AuthAPI.login(values);
      TokenStore.setToken(response.token);
      message.success('Login successful!');

      // Redirect to home page
      history.push('/home');
    } catch (error) {
      message.error('Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // For demo purposes, provide a quick login button
  const handleDemoLogin = () => {
    // Create a demo JWT-like token (header.payload.signature format)
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(
      JSON.stringify({
        sub: 'demo-user',
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // 24 hours from now
        iat: Math.floor(Date.now() / 1000),
        username: 'demo-user',
      }),
    );
    const signature = 'demo-signature';

    const demoToken = `${header}.${payload}.${signature}`;

    TokenStore.setToken(demoToken);
    message.success('Demo login successful!');
    history.push('/home');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f0f2f5',
      }}
    >
      <Card style={{ width: 400, boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={2}>App A Login</Title>
        </div>

        <Form name="login" onFinish={onFinish} layout="vertical" size="large">
          <Form.Item
            label="Username"
            name="username"
            rules={[{ required: true, message: 'Please input your username!' }]}
          >
            <Input placeholder="Enter username" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password placeholder="Enter password" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Login
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Button type="dashed" onClick={handleDemoLogin} block>
            Demo Login (Skip Authentication)
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
