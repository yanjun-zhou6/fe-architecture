// App-scoped routing configuration for app-a
// These routes are used by Umi.js routing system
export const routes = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    name: '首页',
    path: '/home',
    component: './pages/Home',
  },
  {
    name: '权限演示',
    path: '/access',
    component: './pages/Access',
  },
  {
    name: 'CRUD 示例',
    path: '/table',
    component: './pages/Table',
  },
  {
    name: '错误处理演示',
    path: '/error-handling',
    component: './pages/ErrorHandling/ErrorHandlingMain',
  },
];

// For Umi.js apps, we don't need a custom AppRoutes component
// The routing is handled by Umi's built-in router based on the routes config above
export function AppRoutes() {
  // In Umi.js, this should render the outlet for nested routes
  // or simply return the children that Umi provides
  return null; // Umi handles routing automatically
}
