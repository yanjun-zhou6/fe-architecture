import { TokenStore } from '@/shared/auth/token.store';
import { LogoutOutlined } from '@ant-design/icons';
import { history, Link, Outlet, useLocation } from '@umijs/max';
import { Button, Layout, Menu, message } from 'antd';
import React from 'react';

const { Header, Content, Sider } = Layout;

interface AppLayoutProps {
  children?: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();

  const handleLogout = () => {
    TokenStore.clearToken();
    message.success('Logged out successfully');
    history.push('/login');
  };

  const menuItems = [
    {
      key: '/home',
      label: <Link to="/home">首页</Link>,
    },
    {
      key: '/access',
      label: <Link to="/access">权限演示</Link>,
    },
    {
      key: '/table',
      label: <Link to="/table">CRUD 示例</Link>,
    },
    {
      key: '/error-handling',
      label: <Link to="/error-handling">错误处理演示</Link>,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ color: 'white', fontSize: '18px', fontWeight: 'bold' }}>
          App A - Multi-App Demo
        </div>
        <Button
          type="text"
          icon={<LogoutOutlined />}
          onClick={handleLogout}
          style={{ color: 'white' }}
        >
          Logout
        </Button>
      </Header>
      <Layout>
        <Sider width={200} style={{ background: '#fff' }}>
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            style={{ height: '100%', borderRight: 0 }}
            items={menuItems}
          />
        </Sider>
        <Layout style={{ padding: '0 24px 24px' }}>
          <Content
            style={{
              padding: 24,
              margin: 0,
              minHeight: 280,
              background: '#fff',
            }}
          >
            {children || <Outlet />}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
}
