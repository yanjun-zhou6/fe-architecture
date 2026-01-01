// React Router component for app-b routes
import { Navigate, Route, Routes } from 'react-router-dom';
import AnalyticsPage from './pages/Analytics';
import DashboardPage from './pages/Dashboard';
import ReportsPage from './pages/Reports';

// App-scoped routing configuration for app-b
export const routes = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    name: 'Dashboard',
    path: '/dashboard',
    component: './pages/Dashboard',
  },
  {
    name: 'Analytics',
    path: '/analytics',
    component: './pages/Analytics',
  },
  {
    name: 'Reports',
    path: '/reports',
    component: './pages/Reports',
  },
];

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/analytics" element={<AnalyticsPage />} />
      <Route path="/reports" element={<ReportsPage />} />
    </Routes>
  );
}
